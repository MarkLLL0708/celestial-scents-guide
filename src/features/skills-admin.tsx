import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/provider";
import { useAccount } from "@/data/auth";
import * as api from "@/data/skills.functions";
import { StateMessage } from "./shared";
import { Skeleton } from "@/components/scent/controls";

type Pending = { path: string; text: string };

/** Reads .zip files, folders and loose .md files into {path, text}. */
async function readFiles(list: File[]): Promise<Pending[]> {
  const { unzipSync, strFromU8 } = await import("fflate");
  const out: Pending[] = [];
  for (const file of list) {
    const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    if (/\.zip$/i.test(file.name)) {
      const entries = unzipSync(new Uint8Array(await file.arrayBuffer()));
      const base = file.name.replace(/\.zip$/i, "");
      for (const [p, bytes] of Object.entries(entries)) {
        if (!/\.md$/i.test(p) || p.includes("__MACOSX") || p.split("/").some((s) => s.startsWith("."))) continue;
        // keep the zip's own folder; add the zip name only if entries sit at the root
        out.push({ path: p.includes("/") ? p : `${base}/${p}`, text: strFromU8(bytes) });
      }
    } else if (/\.md$/i.test(file.name)) {
      out.push({ path: rel, text: await file.text() });
    }
  }
  return out;
}

export function SkillsAdminPage() {
  const { t } = useLanguage();
  const account = useAccount();
  const client = useQueryClient();
  const rowsFn = useServerFn(api.skillRows),
    uploadFn = useServerFn(api.uploadSkills),
    editFn = useServerFn(api.editSkill),
    deleteFn = useServerFn(api.deleteSkill);
  const q = useQuery({ queryKey: ["skills-admin", account.user?.id], queryFn: () => rowsFn(), enabled: !!account.user });
  const [set, setSet] = useState("mangpai");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => client.invalidateQueries({ queryKey: ["skills-admin"] });

  // Copy the FileList synchronously: the input is reset right after, which empties the live list.
  const onFiles = async (fileList: FileList | null) => {
    const list = Array.from(fileList ?? []);
    if (!list.length) return;
    setBusy(true);
    setStatus("Reading files…");
    try {
      const files = await readFiles(list);
      if (!files.length) throw new Error("No .md files found.");
      let done = 0;
      for (let i = 0; i < files.length; i += 10) {
        const r = await uploadFn({ data: { set, files: files.slice(i, i + 10) } });
        done += r.saved;
        setStatus(`Uploaded ${done} of ${files.length}…`);
      }
      setStatus(`Done. ${done} files uploaded to “${set}”.`);
      await refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : t.accountError);
    } finally {
      setBusy(false);
    }
  };

  if (!account.user)
    return (
      <div className="wide">
        <StateMessage message={t.adminOnly}>
          <Button asChild><Link to="/login">{t.login}</Link></Button>
        </StateMessage>
      </div>
    );
  if (q.isPending) return <div className="wide"><Skeleton /></div>;
  if (q.isError) return <div className="wide"><StateMessage message={t.adminOnly} retry={() => void q.refetch()} /></div>;
  const rows = q.data ?? [];
  const enabledKb = rows.filter((r) => r.enabled && r.kind === "skill").reduce((a, r) => a + Number(r.size_kb), 0);

  return (
    <div className="wide stack library-page">
      <h1 className="xl">reading skills</h1>
      <p className="muted">Private. These files are never shown to customers. The skills engine is off until you approve it.</p>
      <div className="stack">
        <label>
          Skill set name
          <input className="input" value={set} onChange={(e) => setSet(e.target.value)} disabled={busy} />
        </label>
        <label>
          Add .zip or .md files (you can pick many at once)
          <input type="file" multiple accept=".zip,.md" disabled={busy} onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
        </label>
        <label>
          Or add a whole folder
          <input type="file" multiple disabled={busy} {...({ webkitdirectory: "", directory: "" } as object)} onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
        </label>
        {status && <p role="status">{status}</p>}
      </div>
      <p className="muted">{rows.length} files · {rows.filter((r) => r.enabled).length} enabled · {enabledKb.toFixed(1)} KB of enabled skills</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr><th>Set</th><th>Name</th><th>Kind</th><th>KB</th><th>Domains</th><th>Priority</th><th>Risky</th><th>Enabled</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <SkillRow key={r.id} row={r}
                save={async (patch) => { await editFn({ data: { id: r.id, domains: r.domains, priority: r.priority, risky: r.risky, enabled: r.enabled, ...patch } }); await refresh(); }}
                remove={async () => { await deleteFn({ data: { id: r.id } }); await refresh(); }} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Row = { id: string; skill_set: string; name: string; path: string; kind: string; size_kb: number; domains: string[]; priority: number; risky: boolean; enabled: boolean };
function SkillRow({ row, save, remove }: { row: Row; save: (p: Partial<Row>) => Promise<void>; remove: () => Promise<void> }) {
  const [domains, setDomains] = useState(row.domains.join(", "));
  return (
    <tr title={row.path}>
      <td>{row.skill_set}</td>
      <td>{row.name}</td>
      <td>{row.kind}</td>
      <td>{Number(row.size_kb).toFixed(1)}</td>
      <td><input className="input" aria-label="domains" value={domains} onChange={(e) => setDomains(e.target.value)}
        onBlur={() => void save({ domains: domains.split(",").map((s) => s.trim()).filter(Boolean) })} /></td>
      <td><input className="input" type="number" aria-label="priority" defaultValue={row.priority} style={{ width: "5rem" }}
        onBlur={(e) => void save({ priority: Math.max(0, Math.min(999, Number(e.target.value) || 0)) })} /></td>
      <td><input type="checkbox" aria-label="risky" checked={row.risky} onChange={(e) => void save({ risky: e.target.checked })} /></td>
      <td><input type="checkbox" aria-label="enabled" checked={row.enabled} onChange={(e) => void save({ enabled: e.target.checked })} /></td>
      <td><Button variant="outline" size="sm" onClick={() => { if (confirm(`Delete ${row.name}?`)) void remove(); }}>Delete</Button></td>
    </tr>
  );
}
