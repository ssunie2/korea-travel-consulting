'use client'

import { useFormStatus } from 'react-dom'

/**
 * 누르면 "만드는 중"으로 바뀌는 버튼. 유료 일정은 1~3분 걸리는데 그동안 화면이 그대로라
 * "안 눌린다"로 보였다 (써니 2026-12-03). 두 번 눌러 AI 요금이 두 번 나가는 것도 막는다.
 */
export function PendingButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="rounded-full bg-[var(--m-ink)] px-5 py-1.5 text-sm font-medium text-white hover:bg-[#262d45] disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  )
}
