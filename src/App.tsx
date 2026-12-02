import Trace from "./directions/Trace";
import Atlas from "./directions/Atlas";

// ?v=trace | atlas for comparing directions during design.
const directions = { trace: Trace, atlas: Atlas } as const;
type Key = keyof typeof directions;

export default function App() {
  const v = new URLSearchParams(location.search).get("v");
  const key: Key = v && v in directions ? (v as Key) : "trace";
  const Page = directions[key];
  return <Page />;
}
