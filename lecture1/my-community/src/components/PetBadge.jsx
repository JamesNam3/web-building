import { petEmoji } from '../lib/constants'

// 작성자 이름 옆에 붙는 반려동물 프로필 (이름 · 종류 · 나이)
export default function PetBadge({ pet }) {
  if (!pet?.pet_name) return null
  const parts = [pet.pet_type, pet.pet_age != null ? `${pet.pet_age}살` : null].filter(Boolean)
  return (
    <span className="pet-badge">
      {petEmoji(pet.pet_type)} {pet.pet_name}
      {parts.length > 0 && <span className="pet-badge-sub"> · {parts.join(' · ')}</span>}
    </span>
  )
}
