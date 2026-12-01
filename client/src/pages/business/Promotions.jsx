import { useCallback, useEffect, useState } from "react";
import {
    fetchMyPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion
} from "../../services/businessService";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { useConfirm } from "../../components/ui/ConfirmProvider";
import useActionFeedback from "../../hooks/useActionFeedback";
import { rules } from "../../lib/validation";
import { describeError } from "../../lib/errorMessages";

const EMPTY_FORM = {
    title: "",
    description: "",
    discount: "",
    start_date: "",
    end_date: ""
};

/**
 * Mirrors `content.promotion` on the server.
 *
 * The discount is a percentage off, so the ceiling is 100 -- "150% off" is not a
 * discount, and a negative one would raise a price rather than lower it. The
 * date range is checked the same way as an advertisement's, because a promotion
 * that ends before it starts would simply never apply.
 */
const SCHEMA = {
    title: [
        rules.required("Title"),
        rules.minLength(3, "Title must be at least 3 characters"),
        rules.maxLength(200, "Title must be 200 characters or fewer")
    ],
    description: [
        rules.maxLength(5000, "Description must be 5000 characters or fewer")
    ],
    discount: [
        rules.required("Discount"),
        rules.number({ label: "Discount", min: 0, max: 100 })
    ],
    start_date: [rules.required("Start date")],
    end_date: [
        rules.required("End date"),
        rules.afterOrEqual("start_date", "End date")
    ]
};

function Promotions() {
    const confirm = useConfirm();

    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [error, setError] = useState("");

    const {
        values: form,
        fieldErrors,
        formError,
        announcement,
        pending: submitting,
        handleChange,
        handleBlur,
        validateAll,
        reset,
        run
    } = useActionFeedback({ schema: SCHEMA, initialValues: EMPTY_FORM });

    const { run: runDelete } = useActionFeedback();

    const load = useCallback(() => {
        setLoading(true);
        setError("");
        fetchMyPromotions()
            .then((data) => setPromotions(data?.data || []))
            .catch((err) => {
                const e = describeError(err, {
                    fallback: "Couldn't load promotions."
                });

                setError(e.title || "Couldn't load promotions.");
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { load(); }, [load]);

    const closeForm = () => {
        reset(EMPTY_FORM);
        setEditId(null);
        setShowForm(false);
    };

    const toggleForm = () => {
        if (showForm) {
            closeForm();

            return;
        }

        reset(EMPTY_FORM);
        setEditId(null);
        setShowForm(true);
    };

    const handleEdit = (promo) => {
        reset({
            title: promo.title,
            description: promo.description || "",
            discount: String(promo.discount),
            start_date: promo.start_date?.slice(0, 10) || "",
            end_date: promo.end_date?.slice(0, 10) || ""
        });
        setEditId(promo.id);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateAll(form)) {
            return;
        }

        const payload = {
            title: form.title.trim(),
            description: form.description.trim() || null,
            discount: Number(form.discount),
            start_date: form.start_date,
            end_date: form.end_date
        };

        const { ok } = await run(
            () =>
                editId
                    ? updatePromotion(editId, payload)
                    : createPromotion(payload),
            {
                success: editId ? "Promotion updated." : "Promotion created.",
                retry: true
            }
        );

        if (ok) {
            closeForm();
            load();
        }
    };

    const handleDelete = async (promo) => {
        const confirmed = await confirm({
            title: "Delete this promotion?",
            description: promo.title
                ? `"${promo.title}" will be removed permanently.`
                : "This promotion will be removed permanently.",
            confirmLabel: "Delete",
            danger: true
        });

        if (!confirmed) {
            return;
        }

        setDeleting(promo.id);

        const { ok } = await runDelete(() => deletePromotion(promo.id), {
            success: "Promotion deleted.",
            retry: true
        });

        if (ok) {
            load();
        }

        setDeleting(null);
    };

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Promotions</h1>
                    <p className="mt-1 text-sm text-slate-500">Create time-limited promotions to attract customers.</p>
                </div>
                <Button onClick={toggleForm}>
                    {showForm ? "Close" : "+ New promotion"}
                </Button>
            </div>

            {showForm && (
                <Card className="mb-6 max-w-2xl p-6">
                    <h2 className="font-semibold text-slate-900">{editId ? "Edit promotion" : "New promotion"}</h2>
                    {formError && <div role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>}
                    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                        <Input
                            label="Title"
                            id="title"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            maxLength={200}
                            error={fieldErrors.title}
                            required
                        />

                        <Textarea
                            label="Description"
                            id="description"
                            name="description"
                            rows="3"
                            value={form.description}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            maxLength={5000}
                            error={fieldErrors.description}
                        />

                        <Input
                            label="Discount %"
                            id="discount"
                            name="discount"
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={form.discount}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={fieldErrors.discount}
                            hint="The percentage discount applied to the promotion."
                            required
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Start date"
                                id="start_date"
                                name="start_date"
                                type="date"
                                value={form.start_date}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={fieldErrors.start_date}
                                required
                            />
                            <Input
                                label="End date"
                                id="end_date"
                                name="end_date"
                                type="date"
                                value={form.end_date}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                min={form.start_date || undefined}
                                error={fieldErrors.end_date}
                                required
                            />
                        </div>

                        <div className="flex gap-3">
                            <Button type="submit" loading={submitting}>{editId ? "Update" : "Create"}</Button>
                            <Button variant="secondary" type="button" onClick={closeForm}>Cancel</Button>
                        </div>

                        <p aria-live="polite" className="sr-only">
                            {announcement}
                        </p>
                    </form>
                </Card>
            )}

            {loading ? (
                <div className="flex justify-center py-20"><Spinner /></div>
            ) : error ? (
                <EmptyState
                    title="Couldn't load promotions"
                    description={error}
                    action={<Button onClick={load}>Try again</Button>}
                />
            ) : promotions.length === 0 ? (
                <EmptyState title="No promotions yet" description="Create a promotion to offer a time-limited discount to customers." />
            ) : (
                <>
                    <Card className="hidden overflow-hidden md:block">
                        <div className="qf-scroll-x overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-slate-50 text-xs font-semibold tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3">Title</th>
                                        <th className="px-4 py-3">Discount</th>
                                        <th className="px-4 py-3">Period</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {promotions.map((promo) => (
                                        <tr key={promo.id} className="hover:bg-slate-50">
                                            <td className="px-4 py-3 font-medium text-slate-900">{promo.title}</td>
                                            <td className="px-4 py-3 text-indigo-600 font-semibold">{promo.discount}%</td>
                                            <td className="px-4 py-3 text-slate-500 text-xs">
                                                {promo.start_date?.slice(0,10)} — {promo.end_date?.slice(0,10)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge color={promo.status === "ACTIVE" ? "green" : promo.status === "PENDING" ? "amber" : "gray"}>
                                                    {promo.status.toLowerCase()}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="secondary" onClick={() => handleEdit(promo)}>Edit</Button>
                                                    <Button size="sm" variant="danger" loading={deleting === promo.id} onClick={() => handleDelete(promo)}>Delete</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <div className="space-y-3 md:hidden">
                        {promotions.map((promo) => (
                            <Card key={promo.id} className="overflow-hidden">
                                <div className="flex items-start justify-between gap-3 p-4">
                                    <div className="min-w-0">
                                        <h3 className="font-semibold leading-snug text-slate-900">
                                            {promo.title}
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {promo.start_date?.slice(0, 10)} — {promo.end_date?.slice(0, 10)}
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-sm font-extrabold text-amber-700">
                                        {promo.discount}%
                                    </span>
                                </div>
                                {promo.description && (
                                    <p className="line-clamp-2 px-4 text-sm text-slate-500">
                                        {promo.description}
                                    </p>
                                )}
                                <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-3">
                                    <Badge color={promo.status === "ACTIVE" ? "green" : promo.status === "PENDING" ? "amber" : "gray"}>
                                        {promo.status.toLowerCase()}
                                    </Badge>
                                    <div className="flex gap-2">
                                        <Button size="md" variant="secondary" onClick={() => handleEdit(promo)}>Edit</Button>
                                        <Button size="md" variant="danger" loading={deleting === promo.id} onClick={() => handleDelete(promo)}>Delete</Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default Promotions;