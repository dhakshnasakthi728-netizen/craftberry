import { Link } from 'react-router-dom';
import { Flower2 } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';

export default function NotFound() {
  useDocumentTitle('Page Not Found');
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="paper-card p-10">
        <Flower2 className="mx-auto h-14 w-14 text-berry-300" />
        <p className="mt-4 font-script text-2xl text-berry-500">oops, a little lost petal</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-cocoa-800">Page Not Found</h1>
        <p className="mt-3 text-sm text-cocoa-600">We couldn't find the page you were looking for. Let's take you back to the Craftberry studio.</p>
        <Link to="/" className="mt-7 inline-flex"><Button>Back to Home</Button></Link>
      </div>
    </div>
  );
}
