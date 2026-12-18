import Icon from "@/components/Icon";

type CheckboxProps = {
  checked: boolean;
  onChange: () => void;
  size?: number;
  isDisabled?: boolean;
};

const Checkbox = ({ checked, onChange, size = 21, isDisabled = false }: CheckboxProps) => (
  <span className="relative shrink-0" style={{ width: size, height: size }}>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      disabled={isDisabled}
      className="block size-full cursor-pointer appearance-none rounded-[6px] border border-[#E3E2DC] bg-white checked:border-[#18171D] checked:bg-[#18171D] disabled:cursor-not-allowed disabled:border-[#E3E2DC] disabled:bg-[#F3F2F0]"
    />
    {checked && (
      <Icon
        name={isDisabled ? "Check" : "Check-white"}
        size={size === 21 ? 14 : 12}
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 ${isDisabled ? "opacity-30" : ""}`}
      />
    )}
  </span>
);

export default Checkbox;
