import { Link } from "react-router-dom";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";

function NotFound() {
    return (
        <main className="min-h-[70vh] bg-slate-50 px-4 py-16 sm:px-6">
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-12">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-indigo-600">
                    <Icon name="search" className="h-6 w-6" />
                </span>
                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Error 404
                </p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                    This page can't be found
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
                    The link may be broken, or the page may have moved. Let's
                    get you back to something useful.
                </p>
                <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <Button as={Link} to="/" size="lg" className="w-full sm:w-auto">
                        Back to home
                    </Button>
                    <Button
                        as={Link}
                        to="/login"
                        size="lg"
                        variant="outline"
                        className="w-full sm:w-auto"
                    >
                        Log in
                    </Button>
                </div>
            </div>
        </main>
    );
}

export default NotFound;
