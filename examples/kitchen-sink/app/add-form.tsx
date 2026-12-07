// The form that adds a subscriber. A Server Component like the rest. It is
// shown in the dialog, and again in the page when the server turns it down:
// a server cannot reopen a dialog, so it shows the form where it can.
import { Checkbox, Field, Fieldset, Input, Radio, Textarea } from "inert-ui/react";
import { addSubscriber } from "./actions";
import { PLANS } from "./store";

interface Props {
  id: string;
  name?: string;
  email?: string;
  plan?: string;
  /** What the server said, if it turned the form down. */
  error?: string | undefined;
}

export function AddForm({ id, name, email, plan = "free", error }: Props) {
  return (
    <form className="stack" id={id} action={addSubscriber}>
      <Field inLabel="Name" inInvalid="Enter a name.">
        <Input name="name" required defaultValue={name} />
      </Field>
      {/* One Field, two sources of truth: the browser's check and the server's. */}
      <Field
        inLabel="Email"
        inHint="Used for the confirmation only."
        inInvalid="Enter a valid email address."
        inError={error}
      >
        <Input name="email" type="email" required defaultValue={email} />
      </Field>
      <Fieldset>
        <legend>Plan</legend>
        {Object.entries(PLANS).map(([value, label]) => (
          <Radio
            key={value}
            name="plan"
            value={value}
            defaultChecked={value === plan}
            inLabel={label}
          />
        ))}
      </Fieldset>
      <Field inLabel="Note" inHint="Only you see it.">
        <Textarea name="note" />
      </Field>
      <Checkbox name="consent" required inLabel="They agreed to receive messages" />
    </form>
  );
}
