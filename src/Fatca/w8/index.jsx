import { FATCA_FORM_IDS, FATCA_FORM_TYPES } from '../constants'

const W8 = () => (
  <form id={FATCA_FORM_IDS[FATCA_FORM_TYPES.W8]} onSubmit={(event) => event.preventDefault()}>
    <div>W8</div>
  </form>
)

export default W8
