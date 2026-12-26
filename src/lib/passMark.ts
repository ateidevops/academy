/** Share of quiz questions a learner must get right. The database applies the same rule when it issues a certificate. */
export const PASS_MARK = 0.8;

export const passScore = (total: number) => Math.ceil(total * PASS_MARK);
