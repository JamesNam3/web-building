import { useState } from 'react'
import { petEmoji } from '../lib/constants'

export default function Avatar({ user, size = 40 }) {
  const [broken, setBroken] = useState(false)
  const style = { width: size, height: size, fontSize: Math.round(size * 0.5) }
  if (user?.profile_image_url && !broken) {
    return (
      <img
        className="avatar"
        src={user.profile_image_url}
        alt=""
        style={style}
        onError={() => setBroken(true)}
      />
    )
  }
  return (
    <span className="avatar avatar-fallback" style={style} aria-hidden="true">
      {petEmoji(user?.pet_type)}
    </span>
  )
}
