export default function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 pb-24">
      <h2 className="text-[22px] font-medium tracking-[-.01em] text-bright">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}
