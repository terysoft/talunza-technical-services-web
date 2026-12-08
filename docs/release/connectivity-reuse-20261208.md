# Connectivity Studio equipment-reuse increment

Parent 0b143a90ada502432bf14f8f0f0f7561b1533b4e. Fix no-op starting state so it cannot generate a quotation request; add optional per-function existing equipment status (unknown, available, missing, faulty) and technician next step. No customer identifiers or network credentials. Observations are not compatibility proof; no exact SKU, prices, purchases or automated submissions. Consent and old observations reset on changing scope or presets; observation edits reset consent. Existing packages remain. Local-only link wording is now source-neutral.

Authoring environment checked 32 direct helper assertions/scenarios on the function implementations before serialization; Node tests added. Full repository test suite, Next build and browser acceptance are not executed. No CI dispatch or deployment. The canonical local release runner remains the gate.
