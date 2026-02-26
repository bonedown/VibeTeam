import Link from 'next/link';
import { Bot } from 'lucide-react';

const Header = () => {
  return (
    <header className="border-b border-cyan-800/50 p-4">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors">
          <Bot size={28} />
          <h1 className="text-2xl font-bold">Nexus Swarm</h1>
        </Link>
        {/* Navigation links can be added here later */}
      </div>
    </header>
  );
};

export default Header;
