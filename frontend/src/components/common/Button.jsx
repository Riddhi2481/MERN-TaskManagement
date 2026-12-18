const Button = ({
  children,
  type = "button",
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn"
    >
      {children}
    </button>
  );
};

export default Button;