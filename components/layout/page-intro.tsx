export function PageIntro({ title, text, tint = "bg-sky" }: { title: string; text: string; tint?: string }) {
  return (
    <div className={tint}>
      <div className="wrap py-16 lg:py-24">
        <h1 className="title max-w-4xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed text-body">{text}</p>
      </div>
    </div>
  );
}
