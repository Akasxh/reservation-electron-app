interface HeaderProps {
	connected: boolean;
}

export function Header({ connected }: HeaderProps) {
	return (
		<header className="flex items-center justify-between h-14 px-6 border-b border-gray-200 bg-white">
			<h1 className="text-lg font-semibold text-gray-800">Restaurant Manager</h1>
			<div className="flex items-center gap-2 text-sm text-gray-500">
				<span className={`w-2.5 h-2.5 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`} />
				<span>{connected ? "Connected" : "Disconnected"}</span>
			</div>
		</header>
	);
}
