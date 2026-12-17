import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="contenedor flex min-h-[40vh] flex-col items-center justify-center py-20 text-center">
      <h1>Página no encontrada</h1>
      <p className="mt-4">La página que busca no existe o ha cambiado de lugar.</p>
      <Link href="/" className="btn btn-oscuro mt-8">
        Volver al inicio
      </Link>
    </section>
  )
}
