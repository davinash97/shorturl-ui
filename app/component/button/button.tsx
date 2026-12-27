import ButtonInterface from "./button-interface";

export default function Button({
	title,
	className = "",
	type = "button",
	disabled = false,
	onClick,
}: ButtonInterface) {
	return (
		<button
			type={type}
			disabled={disabled}
			onClick={onClick}
			className={`cursor-pointer rounded-xl px-4 py-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
		>
			{title}
		</button>
	);
}
