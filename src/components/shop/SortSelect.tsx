'use client'

import { SORT_OPTIONS, type ProductSort } from '@/lib/shop'

type SortSelectProps = {
  value: string
  params: Record<string, string | undefined>
}

const isSort = (value: string): value is ProductSort => SORT_OPTIONS.some((option) => option.value === value)

const SortSelect = ({ value, params }: SortSelectProps) => {
  const current = isSort(value) ? value : 'defecto'
  return (
    <form method="get" className="flex items-center gap-2 text-xs uppercase tracking-wide text-tinta">
      <label htmlFor="ordenar">Ordenar por</label>
      {Object.entries(params).map(([key, val]) =>
        val && key !== 'orden' && key !== 'page' ? <input key={key} type="hidden" name={key} value={val} /> : null,
      )}
      <select
        id="ordenar"
        name="orden"
        defaultValue={current}
        className="campo-input h-8 w-auto py-0 text-xs normal-case"
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="btn btn-fantasma py-1 text-xs">
          Aplicar
        </button>
      </noscript>
    </form>
  )
}

export default SortSelect
