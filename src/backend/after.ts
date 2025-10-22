import { AsyncLocalStorage } from "node:async_hooks";
import { createMiddleware } from "@tanstack/react-start";

type WorkUnit = () => Promise<void>;

interface AfterStore {
  workUnits: Array<WorkUnit>;
}

const afterStore = new AsyncLocalStorage<AfterStore>();

export const afterMiddleware = createMiddleware().server(async (args) => {
  //

  const store: AfterStore = {
    workUnits: [],
  };

  const response = await afterStore.run(store, async () => await args.next());

  console.log("[after] WORK UNITS", store.workUnits);

  // TODO: Execute the work units

  return response;
});

export const after = (workUnit: WorkUnit) => {
  const store = afterStore.getStore();
  if (!store) {
    throw new Error(
      "after() must be called within a middleware chain including `afterMiddleware`",
    );
  }
  store.workUnits.push(workUnit);
};
