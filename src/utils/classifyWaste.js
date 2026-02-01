module.exports = function classifyWaste(type) {
  switch (type) {
    case "organic":
      return "Composting";
    case "plastic":
    case "metal":
      return "Recycling";
    case "e-waste":
      return "Specialized Recycling";
    case "construction":
      return "Reuse / Recovery";
    default:
      return "Landfill";
  }
};
