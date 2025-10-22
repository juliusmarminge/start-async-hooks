import { createMiddleware, createStart } from "@tanstack/react-start";
import { afterMiddleware } from "./backend/after";

const requestLoggingMiddleware = createMiddleware().server(async (args) => {
  if (process.env.NODE_ENV !== "development") return args.next();

  const pathname = new URL(args.request.url).pathname;
  if (/^\/_serverFn/.test(pathname)) return args.next();

  const styleText = await import("node:util").then((mod) => mod.styleText);

  const startTime = performance.now();

  const method = styleText(
    {
      GET: "green",
      POST: "yellow",
      PUT: "orange",
      DELETE: "red",
    }[args.request.method as never],
    args.request.method
  );

  console.log(`--> ${method} ${pathname}`);

  const response = await args.next();

  const durationMs = performance.now() - startTime;
  let duration = durationMs.toFixed(2) + "ms";
  if (durationMs < 200) duration = styleText("green", duration);
  else if (durationMs < 500) duration = styleText("yellow", duration);
  else duration = styleText("red", duration);

  let status = String(response.response.status);
  if (response.response.status < 300) status = styleText("green", status);
  else if (response.response.status < 400) status = styleText("yellow", status);
  else status = styleText("red", status);

  console.log(`<-- ${status} ${pathname} ${duration}`);
  return response;
});

export const startInstance = createStart(() => ({
  requestMiddleware: [afterMiddleware, requestLoggingMiddleware],
}));
