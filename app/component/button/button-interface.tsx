export default interface ButtonInterface {
	title: string;
	className?: string;
	type?: "submit" | "reset" | "button";
	disabled?: boolean;
	onClick?: React.MouseEventHandler<HTMLButtonElement>;
}
