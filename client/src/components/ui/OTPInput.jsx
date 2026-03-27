import React, { useRef } from 'react';

export default function OTPInput({ value, onChange }) {
  const inputs = useRef([]);
  const digits = value.split('').concat(Array(6).fill('')).slice(0, 6);

  const handle = (i, val) => {
    const arr = digits.slice();
    arr[i] = val.slice(-1);
    onChange(arr.join(''));
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  return (
    <div className="otp-wrap">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          className="otp-box"
          maxLength={1}
          inputMode="numeric"
          value={d}
          onChange={e => handle(i, e.target.value)}
          onKeyDown={e => onKeyDown(i, e)}
        />
      ))}
    </div>
  );
}
