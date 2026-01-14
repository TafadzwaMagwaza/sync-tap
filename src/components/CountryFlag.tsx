// src/components/CountryFlag.tsx
interface CountryFlagProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: { w: 20, h: 15 },
  md: { w: 40, h: 30 },
  lg: { w: 80, h: 60 },
};

export const CountryFlag = ({ code, size = 'md', className = '' }: CountryFlagProps) => {
  const { w, h } = sizes[size];
  
  return (
    <img
      src={`https://flagcdn.com/w${w}/${code.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/w${w * 2}/${code.toLowerCase()}.png 2x`}
      width={w}
      height={h}
      alt={`${code} flag`}
      className={className}
      loading="lazy"
    />
  );
};