import SegmentedControl from './SegmentedControl'

const CHARGING_HOURS = [1, 2, 3, 4, 5, 6].map((hours) => ({
  value: hours,
  label: `${hours} ${hours === 1 ? 'hour' : 'hours'}`,
  shortLabel: `${hours} h`,
}))

type DurationPickerProps = {
  value: number
  onChange: (hours: number) => void
}

function DurationPicker({ value, onChange }: DurationPickerProps) {
  return <SegmentedControl label="Charging time" options={CHARGING_HOURS} value={value} onChange={onChange} isWide />
}

export default DurationPicker
