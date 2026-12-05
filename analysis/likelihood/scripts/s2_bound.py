"""Sprint 2, plan section 2.6: how the generator outcome bounds location-match weight. Run after s2_generator.py."""
import os, csv, json, math, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(HERE, '..', 'outputs')
g = json.load(open(f'{O}/sprint2/generator_bf.json'))
cand = list(csv.DictReader(open(f'{O}/a1_out_of_corridor/candidates_vs_background.csv')))
lr = [float(c['LR_upper']) for c in cand if c['codable'] == 'True' and c['LR_upper'] not in ('', 'inf')]
best, med = max(lr), statistics.median(lr)
rows = []
for c in cand:
    cod = c['codable'] == 'True'
    rows.append(dict(entry=c['entry'], candidate=c['candidate'], F=c['F'], P=c['P'], codable=cod, LR_upper=c['LR_upper'], q_star=c['q25_star'],
                     generator_weight=('feature match: moves a:b odds by at most LR_upper' if cod else 'grade only: no measurable generator weight'),
                     claim_reached=('referent (feature X exists where the entry says); deposit only under generator (a)' if cod else 'referent asserted by grade; not measurable here')))
exp_chance = sum(float(c['q25_star']) for c in cand if c['codable'] == 'True' and c['q25_star'])
out = dict(best_LR_upper=best, median_LR_upper=med, n_F2_codable_rows=len(lr), expected_chance_matches_among_F2_codable_rows=round(exp_chance, 2))
for k in ('primary', 'POSTHOC_primary_B_concentration_capped', 'primary_B_with_kanz'):
    b = g[k]; out[k] = dict(log10BF_ab=b['log10BF_ab'], log10BF_ac=b['log10BF_ac'], log10BF_cb=b['log10BF_cb'], w_hat=b['w_hat_posterior_mean'],
        n_star_ab_at_best=round(abs(b['log10BF_ab']) / math.log10(best), 2), n_star_ab_at_median=round(abs(b['log10BF_ab']) / math.log10(med), 2),
        n_star_ac_at_best=round(abs(b['log10BF_ac']) / math.log10(best), 2), expected_literary_entries=round(b['w_hat_posterior_mean'] * 61, 1))
with open(f'{O}/sprint2/location_bound.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
json.dump(out, open(f'{O}/sprint2/location_bound_summary.json', 'w'), indent=1); print(json.dumps(out, indent=1))
