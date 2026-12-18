// Starter illustration. Swap the file in /public/img (same name) to use a real photograph.
export default function Pic({ name, alt = "", wide = false }: { name: string; alt?: string; wide?: boolean }) {
  return (
    <figure className={`pic${wide ? " wide" : ""}`}>
      <img src={`/img/${name}.svg`} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}
