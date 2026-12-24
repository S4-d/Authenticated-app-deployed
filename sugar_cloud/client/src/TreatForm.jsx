import { useState, useEffect } from "react";

const empty = { name: "", description: "", price: "", emoji: "" };

export default function TreatForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    setForm(editing ? { ...editing } : empty);
    setErrors([]);
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      await onSave({
        name: form.name,
        description: form.description,
        price: form.price === "" ? "" : Number(form.price),
        emoji: form.emoji || undefined,
      });
      setForm(empty);
    } catch (err) {
      setErrors(err.errors || ["Something went wrong"]);
    }
  };

  return (
    <form className="treat-form" onSubmit={submit}>
      <h3>{editing ? "Edit treat" : "Add a new treat"}</h3>
      <input name="name" placeholder="Name" value={form.name} onChange={change} />
      <input name="description" placeholder="Description" value={form.description} onChange={change} />
      <input name="price" type="number" placeholder="Price (₹)" value={form.price} onChange={change} />
      <input name="emoji" placeholder="Emoji (optional)" value={form.emoji || ""} onChange={change} />
      {errors.length > 0 && (
        <ul className="form-errors">
          {errors.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
      )}
      <div className="form-buttons">
        <button type="submit">{editing ? "Save changes" : "Add treat"}</button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}