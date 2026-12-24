import Button from '../primitives/Button.jsx';

/**
 * DeletePress: "Delete" as a button, the one form of it in the Library: on a settlement's line, at the head of a campaign's
 * folder and in the Select bar. It is the red blot, the colour that warns, and so is the answer that deletes in the question it
 * unfolds; what keeps and what opens stays sepia.
 *
 * It says whether its question is open by `aria-expanded` and names it by `aria-controls`, never by `aria-pressed`: a press
 * with that state is drawn as one choice of a set, in words alone. While the question stands open the press holds a deeper step
 * of its red (styles/blot.css, `data-asked`), so that it does not read as a second answer.
 *
 * @param {{ name?: string, asked?: boolean, question?: string, [rest: string]: any }} props
 *   name: whose deletion it is, for the ear; asked: its question stands open; question: the id the open question has
 */
export default function DeletePress({ name, asked = false, question, ...rest }) {
  return (
    <Button variant="danger" size="sm" aria-label={name ? `Delete ${name}` : undefined} data-asked={asked ? '' : undefined}
      aria-expanded={asked} aria-controls={asked && question ? question : undefined} {...rest}>
      Delete
    </Button>
  );
}
