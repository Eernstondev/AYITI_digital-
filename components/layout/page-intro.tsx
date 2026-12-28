export function PageIntro({ title, text }: { title: string; text: string }) {
  return (
    <div className="wrap pt-20 pb-16 lg:pt-32 lg:pb-24">
      <h1 className="title max-w-4xl">{title}</h1>
      <p className="mt-6 max-w-2xl text-xl leading-relaxed text-body">{text}</p>
    </div>
  );
}
