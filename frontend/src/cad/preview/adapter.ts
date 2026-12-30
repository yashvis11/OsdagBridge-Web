/**
 * adapters.ts
 *
 * The one place the previews get their numbers from. Today it reads the mock. When the
 * Additional Inputs form is merged, these functions will read the store instead, and nothing
 * else in the previews has to change.
 */
import { MOCK } from "../../mocks/additionalInputs.mock";
import type { GirderDetailsData } from "./girderDetails";

export const girderInputs = () => MOCK.girder;
export const bracingInputs = () => MOCK.bracing;
export const stiffenerInputs = () => MOCK.stiffener;
export const typicalSectionInputs = () => MOCK.typicalSection;
export const girderDetailsInputs = (): GirderDetailsData => MOCK.girderDetails;
