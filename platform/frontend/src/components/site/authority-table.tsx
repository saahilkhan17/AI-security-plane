import { cn } from "@/lib/utils";

type Holder = "model" | "platform" | "you";

const HOLDERS: { id: Holder; name: string; note: string }[] = [
  { id: "model", name: "Model", note: "proposes only" },
  { id: "platform", name: "Platform", note: "deterministic" },
  { id: "you", name: "You", note: "decide" },
];

// Every row is a product fact (PRODUCT.md, Positioning); one holder each.
const ROWS: { action: string; holder: Holder }[] = [
  { action: "Propose a patch for a finding", holder: "model" },
  { action: "Build the diff from that proposal", holder: "platform" },
  { action: "Run validation and report passed, failed or not applicable", holder: "platform" },
  { action: "Move the pipeline from one state to the next", holder: "platform" },
  { action: "Hold the GitHub credentials", holder: "platform" },
  { action: "Accept a fix and open its pull request", holder: "you" },
  { action: "Verify the pull request head before merging", holder: "platform" },
  { action: "Merge", holder: "you" },
];

/**
 * Who holds each decision, drawn as three vertical rails with a node where
 * the holder sits. The model's rail is dashed: its output is untrusted.
 */
export function AuthorityTable() {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full border-collapse text-left sm:min-w-[36rem]">
        <caption className="sr-only">
          Who holds each decision: the model, the platform, or you
        </caption>
        <thead>
          <tr className="border-b">
            <th scope="col" className="pb-5 align-bottom text-sm font-normal text-muted-foreground">
              Decision
            </th>
            {HOLDERS.map((h) => (
              <th key={h.id} scope="col" className="w-16 pb-5 text-center align-bottom sm:w-28">
                <span className="block text-base leading-6 font-medium sm:text-xl sm:leading-7">
                  {h.name}
                </span>
                <span className="hidden text-sm font-normal text-muted-foreground sm:block">
                  {h.note}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.action} className="border-b last:border-b-0">
              <th scope="row" className="py-4 pr-3 text-sm leading-6 font-normal sm:pr-6 sm:text-base">
                {row.action}
              </th>
              {HOLDERS.map((h) => {
                const holds = row.holder === h.id;
                return (
                  <td key={h.id} className="relative py-4 text-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-y-0 left-1/2 -translate-x-1/2",
                        h.id === "model"
                          ? "border-l-2 border-dashed border-[var(--ink-300)]"
                          : "w-0.5 bg-[var(--ink-200)]",
                      )}
                    />
                    {holds ? (
                      <>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative inline-block size-4 rounded-full border-[3px] align-middle",
                            h.id === "model"
                              ? "border-[var(--ink-950)] bg-background"
                              : "border-[var(--ink-950)] bg-[var(--ink-950)]",
                          )}
                        />
                        <span className="sr-only">{h.name} holds this</span>
                      </>
                    ) : (
                      <span className="sr-only">No</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
