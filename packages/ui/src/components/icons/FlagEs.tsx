import React, { SVGProps } from 'react'

// Bendera Spanyol tanpa lambang: merah, kuning (dua kali lebih tinggi), merah.
export default function FlagEs(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#aa151b" d="M0 0h512v512H0Z"></path>
      <path fill="#f1bf00" d="M0 128h512v256H0Z"></path>
    </svg>
  )
}
