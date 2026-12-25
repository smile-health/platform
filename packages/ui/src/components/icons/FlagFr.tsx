import React, { SVGProps } from 'react'

// Bendera Prancis: tiga lajur tegak biru, putih, dan merah.
export default function FlagFr(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#fff" d="M0 0h512v512H0Z"></path>
      <path fill="#000091" d="M0 0h170.7v512H0Z"></path>
      <path fill="#e1000f" d="M341.3 0H512v512H341.3Z"></path>
    </svg>
  )
}
