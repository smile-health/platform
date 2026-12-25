import React, { SVGProps } from 'react'

// Bendera Kenya: hitam, merah, hijau dengan garis putih, serta perisai dan dua tombak.
export default function FlagSw(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 512 512"
      {...props}
    >
      <path fill="#fff" d="M0 0h512v512H0Z"></path>
      <path d="M0 0h512v144H0Z"></path>
      <path fill="#b00" d="M0 168h512v176H0Z"></path>
      <path fill="#060" d="M0 368h512v144H0Z"></path>
      <path fill="#fff" d="m160 410 9 5L353 103l-9-5Zm192 0-9 5L159 103l9-5Z"></path>
      <path fill="#fff" d="m146 66 38 38-24 16Zm220 0-38 38 24 16Z"></path>
      <path fill="#b00" d="M256 96c92 90 92 230 0 320-92-90-92-230 0-320Z"></path>
      <path d="M205 164c28 58 28 126 0 184-26-58-26-126 0-184Zm102 0c-28 58-28 126 0 184 26-58 26-126 0-184Z"></path>
      <path fill="#fff" d="M256 214c16 26 16 58 0 84-16-26-16-58 0-84Z"></path>
    </svg>
  )
}
