"""Offline financial admission proof. Synthetic only; not a serving endpoint."""
import sqlite3
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

# Integer micro-USD. Fixed synthetic policy, not authorization to spend.
LIMITS = (500_000, 10_000_000, 200_000, 100_000, 50_000)
SCHEMA = """
CREATE TABLE IF NOT EXISTS attempts (
 id TEXT PRIMARY KEY, tenant TEXT NOT NULL, feature TEXT NOT NULL, run TEXT NOT NULL,
 reserved INTEGER NOT NULL CHECK(reserved > 0), state TEXT NOT NULL,
 billed INTEGER, settled_at TEXT);
CREATE TABLE IF NOT EXISTS control (id INTEGER PRIMARY KEY CHECK(id=1), frozen INTEGER NOT NULL);
INSERT OR IGNORE INTO control VALUES (1,0);
"""

class SpendProof:
    def __init__(self, path, clock=lambda: datetime.now(timezone.utc)):
        self.path, self.clock = path, clock
        with sqlite3.connect(path) as db:
            db.executescript(SCHEMA)

    def _tx(self, op):
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        try:
            db.execute('BEGIN IMMEDIATE')
            result = op(db)
            db.execute('COMMIT')
            return result
        except BaseException:
            db.execute('ROLLBACK') if db.in_transaction else None
            raise
        finally:
            db.close()

    def _now(self):
        t = self.clock()
        if t.tzinfo is None:
            raise ValueError('timezone required')
        return t.astimezone(timezone.utc).isoformat()

    def reserve(self, attempt, tenant, feature, run, ceiling):
        # All fields must originate from trusted server policy in a real integration.
        if any(not isinstance(x, str) or not x.strip() for x in (attempt,tenant,feature,run)):
            raise ValueError('missing identity')
        if type(ceiling) is not int or not 0 < ceiling <= LIMITS[-1]:
            raise ValueError('invalid ceiling')
        def op(db):
            existing = db.execute('SELECT tenant,feature,run,reserved FROM attempts WHERE id=?',(attempt,)).fetchone()
            if existing:
                if existing != (tenant,feature,run,ceiling):
                    raise ValueError('attempt identity collision')
                return 'duplicate_no_dispatch'
            if db.execute('SELECT frozen FROM control WHERE id=1').fetchone()[0]:
                return 'frozen'
            now = self._now()
            # Open/unknown exposure is carried across calendar boundaries. Settled
            # usage is attributed to settlement UTC period in this proof only.
            for scope,args,period,limit in (
                ('1=1',(),now[:10],LIMITS[0]),
                ('1=1',(),now[:7],LIMITS[1]),
                ('tenant=?',(tenant,),now[:10],LIMITS[2]),
                ('tenant=? AND feature=?',(tenant,feature),now[:10],LIMITS[3]),
                ('tenant=? AND run=?',(tenant,run),'',LIMITS[4]),
            ):
                used = db.execute(f'''SELECT COALESCE(SUM(CASE WHEN state IN ('held','unknown')
                    THEN reserved WHEN state='settled' AND settled_at LIKE ? THEN billed ELSE 0 END),0)
                    FROM attempts WHERE {scope}''',(period+'%',*args)).fetchone()[0]
                if used + ceiling > limit:
                    return 'budget_denied'
            db.execute("INSERT INTO attempts VALUES (?,?,?,?,?,'held',NULL,NULL)",(attempt,tenant,feature,run,ceiling))
            return 'reserved'
        return self._tx(op)

    def unknown(self, attempt):
        def op(db):
            cur = db.execute("UPDATE attempts SET state='unknown' WHERE id=? AND state IN ('held','unknown')",(attempt,))
            if cur.rowcount != 1:
                raise ValueError('no open attempt')
        self._tx(op)

    def settle(self, attempt, billed):
        # Only trusted provider reconciliation may supply a final charge, including
        # verified zero. A timeout or absent usage is NOT evidence of zero charge.
        if type(billed) is not int or not 0 <= billed <= 1_000_000_000:
            raise ValueError('invalid actual charge')
        def op(db):
            row = db.execute('SELECT reserved,state,billed FROM attempts WHERE id=?',(attempt,)).fetchone()
            if not row:
                raise ValueError('unknown attempt')
            reserved,state,prior = row
            if state == 'settled':
                if prior != billed:
                    db.execute('UPDATE control SET frozen=1 WHERE id=1')
                    return 'conflicting_receipt_frozen'
                return 'duplicate_receipt'
            db.execute("UPDATE attempts SET state='settled',billed=?,settled_at=? WHERE id=?",(billed,self._now(),attempt))
            if billed > reserved:
                db.execute('UPDATE control SET frozen=1 WHERE id=1')
                return 'overrun_frozen'
            return 'settled'
        return self._tx(op)

class ProofTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name)/'proof.db'
        self.now = datetime(2026,12,3,tzinfo=timezone.utc)
        self.p = SpendProof(self.path,lambda:self.now)
    def reserve(self,i,amount=50_000,tenant='t',feature='f',run=None):
        return self.p.reserve(str(i),tenant,feature,run or str(i),amount)
    def test_duplicate_and_collision(self):
        self.assertEqual(self.reserve(1),'reserved')
        self.assertEqual(self.reserve(1),'duplicate_no_dispatch')
        with self.assertRaises(ValueError): self.reserve(1,1)
    def test_invalid_ceiling(self):
        for bad in (0,-1,50_001,True,float('nan')):
            with self.assertRaises(ValueError): self.reserve(1,bad)
    def test_run_cap_across_attempts(self):
        self.assertEqual(self.reserve(1,30_000,run='r'),'reserved')
        self.assertEqual(self.reserve(2,30_000,run='r'),'budget_denied')
    def test_concurrent_feature_cap(self):
        with ThreadPoolExecutor(max_workers=8) as pool:
            results=list(pool.map(self.reserve,range(8)))
        self.assertEqual(results.count('reserved'),2)
        self.assertEqual(results.count('budget_denied'),6)
    def test_tenant_cap(self):
        for i in range(4): self.assertEqual(self.reserve(i,feature=str(i)),'reserved')
        self.assertEqual(self.reserve(5,feature='new'),'budget_denied')
        self.assertEqual(self.reserve(6,tenant='other'),'reserved')
    def test_global_daily_cap(self):
        for i in range(10): self.assertEqual(self.reserve(i,tenant=str(i)),'reserved')
        self.assertEqual(self.reserve(10,tenant='new'),'budget_denied')
    def test_unknown_survives_restart_and_month_rollover(self):
        self.reserve(1); self.p.unknown('1'); self.reserve(2)
        self.now=datetime(2027,1,1,tzinfo=timezone.utc)
        self.p=SpendProof(self.path,lambda:self.now)
        self.assertEqual(self.reserve(3),'budget_denied')
        self.assertEqual(self.p.settle('1',0),'settled')
        self.assertEqual(self.reserve(3),'reserved')
    def test_settlement_and_duplicate(self):
        self.reserve(1); self.p.settle('1',10_000)
        self.assertEqual(self.p.settle('1',10_000),'duplicate_receipt')
        self.assertEqual(self.reserve(2),'reserved')
        self.assertEqual(self.reserve(3,40_000),'reserved')
    def test_overrun_persisted_freeze(self):
        self.reserve(1); self.assertEqual(self.p.settle('1',60_000),'overrun_frozen')
        self.p=SpendProof(self.path,lambda:self.now)
        self.assertEqual(self.reserve(2),'frozen')
    def test_conflicting_receipt_freezes(self):
        self.reserve(1); self.p.settle('1',10_000)
        self.assertEqual(self.p.settle('1',11_000),'conflicting_receipt_frozen')
        self.assertEqual(self.reserve(2),'frozen')
    def test_monthly_cap(self):
        for day in range(1,21):
            self.now=datetime(2026,12,day,tzinfo=timezone.utc)
            for n in range(10):
                i=f'{day}-{n}'
                self.assertEqual(self.reserve(i,tenant=str(n)),'reserved')
                self.p.settle(i,50_000)
        self.now=datetime(2026,12,21,tzinfo=timezone.utc)
        self.assertEqual(self.reserve('next'),'budget_denied')
        self.now=datetime(2027,1,1,tzinfo=timezone.utc)
        self.assertEqual(self.reserve('next'),'reserved')

if __name__ == '__main__':
    unittest.main(verbosity=2)
