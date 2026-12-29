/** H1 and the direct answer every page opens with. */
export function PageHead({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="wrap page-head">
      <h1>{title}</h1>
      <p className="lead" data-lead="">
        {lead}
      </p>
    </div>
  );
}
