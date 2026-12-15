import { STATUS } from "@/lib/labels";
export default function Status({ s }) {
  const st = STATUS[s] || STATUS.recue;
  return <span className={`pill t-${st.tone}`}>{st.label}</span>;
}
