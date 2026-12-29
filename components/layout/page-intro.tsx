export function PageIntro({ title, text }: { title: string; text?: string }) {
  return (
    <div className="pt-10 sm:pt-20">
      <h1 className="wrap title">{title}</h1>
      {text && <div className="inset mt-8 sm:mt-10"><p className="letter">{text}</p></div>}
    </div>
  );
}
