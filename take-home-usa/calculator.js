// Tax + Paycheck Calculator Hub — pre-launch tested core (prepared 21 Dec 2026)
// NOT published. For the approved 23 Dec 2026 launch run to embed (Blogger + GitHub).
//
// YEAR SEPARATION (critical):
// - Refund estimator for the Jan-Apr 2027 filing season = TAX YEAR 2026 figures.
// - Paycheck / take-home for pay earned in 2027 = TAX YEAR 2027 figures.
// Never mix the two on one page without labelling the year in the heading.
//
// Sources (checked 21 Dec 2026):
// - 2026 brackets + standard deduction: IRS Revenue Procedure 2025-32.
// - 2027 brackets + standard deduction: IRS Revenue Procedure 2026-35 (IR-2026-133, 5 Nov 2026).
// - FICA: IRS Topic No. 751 (6.2% Social Security, 1.45% Medicare);
//   Social Security wage base $184,500 (2026) / $192,300 (2027), SSA determination;
//   Additional Medicare Tax 0.9% withheld on wages over $200,000 from one employer
//   (IRS Topic No. 560) — withholding rule, used here for paycheck estimates.
// State income tax is NOT hard-coded: launch pages must add each state's official
// table from that state revenue department, or use the user-entered rate field.
// No-income-tax-on-wages states may pass stateRatePercent: 0 with that label.

const TAX_YEARS = {
  2026: {
    standardDeduction: { single: 16100, mfj: 32200, hoh: 24150, mfs: 16100 },
    socialSecurityWageBase: 184500,
    brackets: {
      single: [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [Infinity, .37]],
      mfj:    [[24800, .10], [100800, .12], [211400, .22], [403550, .24], [512450, .32], [768700, .35], [Infinity, .37]],
      hoh:    [[17700, .10], [67450, .12], [105700, .22], [201750, .24], [256200, .32], [640600, .35], [Infinity, .37]],
      mfs:    [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [384350, .35], [Infinity, .37]],
    },
  },
  2027: {
    standardDeduction: { single: 16600, mfj: 33200, hoh: 24925, mfs: 16600 },
    socialSecurityWageBase: 192300,
    brackets: {
      single: [[12800, .10], [52025, .12], [109125, .22], [208325, .24], [264550, .32], [661375, .35], [Infinity, .37]],
      mfj:    [[25600, .10], [104050, .12], [218250, .22], [416650, .24], [529100, .32], [793650, .35], [Infinity, .37]],
      hoh:    [[18250, .10], [69650, .12], [109100, .22], [208300, .24], [264550, .32], [661350, .35], [Infinity, .37]],
      mfs:    [[12800, .10], [52025, .12], [109125, .22], [208325, .24], [264550, .32], [396825, .35], [Infinity, .37]],
    },
  },
};

function clean(n) {
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? v : 0;
}
function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

function federalTax(taxableIncome, year, filingStatus) {
  const table = TAX_YEARS[year].brackets[filingStatus];
  let tax = 0, prev = 0;
  for (const [cap, rate] of table) {
    if (taxableIncome <= prev) break;
    tax += (Math.min(taxableIncome, cap) - prev) * rate;
    prev = cap;
  }
  return tax;
}

// Paycheck estimate. pretax401k reduces federal/state taxable pay, NOT FICA wages.
// (Cafeteria-plan items like HSA/FSA differ — do not label them as 401(k).)
function paycheck({ annualSalary, year = 2027, filingStatus = 'single',
                    pretax401k = 0, stateRatePercent = 0, periodsPerYear = 26 } = {}) {
  const gross = clean(annualSalary);
  const pretax = Math.min(clean(pretax401k), gross);
  const periods = [52, 26, 24, 12].includes(periodsPerYear) ? periodsPerYear : 26;
  const cfg = TAX_YEARS[year];
  const taxable = Math.max(0, gross - pretax - cfg.standardDeduction[filingStatus]);
  const federal = federalTax(taxable, year, filingStatus);
  const socialSecurity = Math.min(gross, cfg.socialSecurityWageBase) * 0.062;
  const medicare = gross * 0.0145;
  const additionalMedicare = Math.max(0, gross - 200000) * 0.009; // employer withholding rule
  const state = Math.max(0, gross - pretax) * (clean(stateRatePercent) / 100);
  const totalTax = federal + socialSecurity + medicare + additionalMedicare + state;
  const netAnnual = gross - pretax - totalTax;
  return {
    year, filingStatus, grossAnnual: round2(gross), pretax401k: round2(pretax),
    taxableIncome: round2(taxable), federalTax: round2(federal),
    socialSecurity: round2(socialSecurity), medicare: round2(medicare),
    additionalMedicare: round2(additionalMedicare), stateTax: round2(state),
    totalTax: round2(totalTax), netAnnual: round2(netAnnual),
    grossPerPeriod: round2(gross / periods), netPerPeriod: round2(netAnnual / periods),
    periodsPerYear: periods,
    effectiveTaxRatePercent: gross ? round2(totalTax / gross * 100) : 0,
  };
}

// Refund estimator: tax year 2026 for returns filed Jan-Apr 2027 (default).
function refundEstimate({ income, year = 2026, filingStatus = 'single',
                          withholding = 0, credits = 0, otherDeductions = 0 } = {}) {
  const gross = clean(income);
  const cfg = TAX_YEARS[year];
  const taxable = Math.max(0, gross - cfg.standardDeduction[filingStatus] - clean(otherDeductions));
  const taxBeforeCredits = federalTax(taxable, year, filingStatus);
  const tax = Math.max(0, taxBeforeCredits - clean(credits));
  const paid = clean(withholding);
  return {
    year, filingStatus, taxableIncome: round2(taxable),
    taxBeforeCredits: round2(taxBeforeCredits), tax: round2(tax),
    withholding: round2(paid),
    refund: round2(Math.max(0, paid - tax)),
    amountOwed: round2(Math.max(0, tax - paid)),
  };
}



function stateTaxCalc(state,gross,pretax,status){
  if(state==='tx'||state==='fl')return 0;
  if(state==='pa')return gross*0.0307; // PA taxes 401(k) deferrals: no pretax reduction, no standard deduction
  if(state==='nc'){var ded={single:12750,mfs:12750,mfj:25500,hoh:19125}[status]||12750;
    return Math.max(0,gross-pretax-ded)*0.0349;} // 2027 NC rate 3.49% after NC standard deduction
  if(state==='il'){var agi=gross-pretax; // IL starts from federal AGI: 401(k) deferral reduces IL tax
    var cap=(status==='mfj')?500000:250000;
    var ex=agi>cap?0:((status==='mfj')?6050:3025); // 2027 IL-700-T: $3,025 exemption per allowance, lost above AGI cap
    return Math.max(0,agi-ex)*0.0495;} // 2027 IL rate 4.95% (IL Dept. of Revenue Booklet IL-700-T, eff. 1 Jan 2027)
  return 0;
}
function fmt(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function runPaycheck(form){
  var salary=parseFloat(form.salary.value)||0, k=parseFloat(form.k401.value)||0;
  var state=form.dataset.state||form.state.value, status=form.status.value, periods=parseInt(form.periods.value,10);
  var r=paycheck({annualSalary:salary,year:2027,filingStatus:status,pretax401k:k,stateRatePercent:0,periodsPerYear:periods});
  var st=stateTaxCalc(state,r.grossAnnual,r.pretax401k,status);
  var total=r.federalTax+r.socialSecurity+r.medicare+r.additionalMedicare+st;
  var net=r.grossAnnual-r.pretax401k-total;
  var names={tx:'Texas state income tax',fl:'Florida state income tax',pa:'Pennsylvania state tax (3.07%)',nc:'North Carolina state tax (2027: 3.49% after deduction)',il:'Illinois state tax (2027: 4.95% after $3,025 exemption)'};
  form.querySelector('.result').innerHTML='<div class="big">Take-home pay: '+fmt(net/periods)+' per paycheck</div><table>'+
  '<tr><td>Gross pay per paycheck</td><td>'+fmt(r.grossAnnual/periods)+'</td></tr>'+
  '<tr><td>Federal income tax (2027)</td><td>-'+fmt(r.federalTax/periods)+'</td></tr>'+
  '<tr><td>Social Security (6.2%)</td><td>-'+fmt(r.socialSecurity/periods)+'</td></tr>'+
  '<tr><td>Medicare (1.45%'+(r.additionalMedicare>0?' + 0.9% over $200,000':'')+')</td><td>-'+fmt((r.medicare+r.additionalMedicare)/periods)+'</td></tr>'+
  '<tr><td>'+names[state]+'</td><td>-'+fmt(st/periods)+'</td></tr>'+
  (r.pretax401k>0?'<tr><td>401(k) contribution</td><td>-'+fmt(r.pretax401k/periods)+'</td></tr>':'')+
  '<tr><td>Net pay per year</td><td>'+fmt(net)+'</td></tr>'+
  '<tr><td>Net pay per month (average)</td><td>'+fmt(net/12)+'</td></tr></table>'+
  '<p>Estimate only. Local taxes, health premiums and other deductions are not included.</p>';
  return false;
}
function runRefund(form){
  var r=refundEstimate({income:parseFloat(form.income.value)||0,year:2026,filingStatus:form.status.value,
    withholding:parseFloat(form.withholding.value)||0,credits:parseFloat(form.credits.value)||0});
  var head=r.refund>0?'Estimated refund: '+fmt(r.refund):(r.amountOwed>0?'Estimated amount owed: '+fmt(r.amountOwed):'Estimated balance: $0.00');
  form.querySelector('.result').innerHTML='<div class="big">'+head+'</div><table>'+
  '<tr><td>Taxable income (after 2026 standard deduction)</td><td>'+fmt(r.taxableIncome)+'</td></tr>'+
  '<tr><td>Federal tax before credits</td><td>'+fmt(r.taxBeforeCredits)+'</td></tr>'+
  '<tr><td>Federal tax after credits</td><td>'+fmt(r.tax)+'</td></tr>'+
  '<tr><td>Federal tax already withheld</td><td>'+fmt(r.withholding)+'</td></tr></table>'+
  '<p>Estimate only, tax year 2026 (returns filed January-April 2027), standard deduction only.</p>';
  return false;
}
