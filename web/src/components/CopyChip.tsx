import { useState } from "react";
import { short } from "../lib/format";
import { explorerAddr } from "../lib/config";
import { copyText } from "../lib/clipboard";

/** Address pill: click to copy, small link to the block explorer. */
export function CopyChip({ value, chainId, icon }: { value: string; chainId: number; icon: string }) {
  const [ok, setOk] = useState(false);
  const url = explorerAddr(chainId, value);
  const copy = () => copyText(value).then((done) => { if (done) { setOk(true); setTimeout(() => setOk(false), 1200); } });
  return (
    <span className="pill chip">
      <button type="button" onClick={copy} aria-label={ok ? "Copied" : `Copy ${value}`}>
        {icon} {ok ? "copied!" : short(value)}
      </button>
      {url && <a href={url} target="_blank" rel="noreferrer" title="Open in explorer" aria-label="Open in explorer">↗</a>}
    </span>
  );
}
