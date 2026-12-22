import type { ShowcasePlantConfig } from '../../data/showcasePlants'

interface SpecimenRailProps {
  plants: ShowcasePlantConfig[]
  activeIndex: number
  onSelect: (index: number) => void
}

export function SpecimenRail({ plants, activeIndex, onSelect }: SpecimenRailProps) {
  const activePlant = plants[activeIndex] ?? plants[0]

  return (
    <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-6">
      <div className="hidden lg:block">
        <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#3a6647]">
          Curated Specimens
        </p>
        <div className="botanical-hairline mt-2.5 h-px w-16" />
      </div>

      <nav aria-label="Exhibition specimens" className="flex gap-1.5 sm:gap-2 lg:flex-col lg:gap-3.5">
        {plants.map((plant, idx) => {
          const isActive = idx === activeIndex
          return (
            <button
              key={plant.id}
              type="button"
              onClick={() => onSelect(idx)}
              aria-current={isActive ? 'step' : undefined}
              className={`group flex items-center gap-3 rounded-full px-3 py-1.5 text-left transition lg:rounded-none lg:px-0 lg:py-1 ${
                isActive
                  ? 'bg-[#153422]/10 text-[#0f2418] lg:bg-transparent'
                  : 'text-[#3f644b]/70 hover:text-[#0f2418]'
              }`}
            >
              <span
                className={`hidden h-px transition-all duration-300 lg:inline-block ${
                  isActive ? 'w-8 bg-[#153422]' : 'w-3 bg-[#153422]/30 group-hover:w-5'
                }`}
              />
              <span className="font-serif text-sm tracking-wider">
                {plant.indexLabel}
              </span>
              <span
                className={`hidden text-xs tracking-wide transition xl:inline-block ${
                  isActive ? 'font-semibold text-[#0f2418]' : 'text-[#3f644b]/75 group-hover:text-[#0f2418]'
                }`}
              >
                {plant.name}
              </span>
            </button>
          )
        })}
      </nav>

      <span className="text-[10px] uppercase tracking-[0.26em] text-[#3a6647] lg:hidden">
        {activePlant.indexLabel} / 0{plants.length}
      </span>
    </div>
  )
}
