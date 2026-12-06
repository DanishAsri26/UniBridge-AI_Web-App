/**
 * Sample FYP abstract for the Viva Simulator demo.
 *
 * TODO: swap for the real FYP abstract from src/data/samples when Emy adds
 * the sample index (step 0.5), so Flow A pulls it like the other samples.
 */
export const FYP_SAMPLE = `PredictStay: A Mobile Application for Predicting Student Dropout Risk

Problem statement: Student attrition is a growing concern for Malaysian private universities. Early identification of at-risk students is difficult because warning signs are scattered across attendance records, LMS activity and assessment grades.

Objective: To develop PredictStay, an Android mobile application that predicts each student's risk of dropping out and notifies academic advisors in time for intervention.

Methodology: The project followed a hybrid waterfall-agile process. A Random Forest classifier was trained on 2,400 anonymised student records from three intakes, using 14 features including attendance rate, LMS login frequency, assignment submission timeliness, CGPA trend and fee payment delays. The dataset was split 70/30 for training and testing, with 5-fold cross-validation.

Results: The model achieved 87% accuracy, 0.83 F1-score for the at-risk class, and identified 78% of actual dropouts at least four weeks before withdrawal. A usability test with 12 academic advisors scored the app 4.2/5 on the System Usability Scale.

Limitations: The dataset came from a single institution, so the model may not generalise. Features such as mental health and financial pressure were not captured due to privacy constraints. The advisor notification workflow was evaluated only in a short pilot.`;
