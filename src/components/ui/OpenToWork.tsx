import { profile } from '@/data/profile'

export default function OpenToWork() {
  return <span className="availability">{profile.availability}</span>
}
