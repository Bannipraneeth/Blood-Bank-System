// Calculate donor eligibility based on last donation date
// Rule: Donors must wait at least 3 months (90 days) between donations

const calculateEligibility = (lastDonationDate) => {
  if (!lastDonationDate) {
    return { status: 'Eligible', daysUntilEligible: 0 };
  }

  const today = new Date();
  const lastDonation = new Date(lastDonationDate);
  const daysSinceDonation = Math.floor((today - lastDonation) / (1000 * 60 * 60 * 24));
  const daysUntilEligible = Math.max(0, 90 - daysSinceDonation);

  if (daysSinceDonation >= 90) {
    return { status: 'Eligible', daysUntilEligible: 0 };
  } else {
    return { 
      status: 'Not Eligible - Temporary', 
      daysUntilEligible,
      eligibleDate: new Date(lastDonation.getTime() + 90 * 24 * 60 * 60 * 1000)
    };
  }
};

const checkMedicalEligibility = (profile) => {
  if (profile.is_over_18 === false || profile.is_under_65 === false) {
    return { status: 'Not Eligible - Permanent', reason: 'Age requirements not met' };
  }

  if (profile.weight_over_50kg === false) {
    return { status: 'Not Eligible - Permanent', reason: 'Weight requirement not met' };
  }

  return null; // Medical requirements met
};

const getOverallEligibility = (profile, lastDonationDate) => {
  // Check medical eligibility first
  const medicalCheck = checkMedicalEligibility(profile);
  if (medicalCheck) {
    return medicalCheck;
  }

  // Check donation gap
  const donationCheck = calculateEligibility(lastDonationDate);
  return donationCheck;
};

module.exports = {
  calculateEligibility,
  checkMedicalEligibility,
  getOverallEligibility,
};

