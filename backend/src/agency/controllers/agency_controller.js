const agencyService = require('../services/agency_services');

const createAgency = async (req, res) => {
  try {
    // Basic validation
    if (!req.body.contacts || !Array.isArray(req.body.contacts)) {
        return res.status(400).json({ error: "At least one contact person is required" });
    }
    const newAgency = await agencyService.createAgency(req.body);
    res.status(201).json(newAgency);
  } catch (error) {
    console.error("Create Agency Error:", error);
    res.status(500).json({ error: "Failed to create agency" });
  }
};

const getAgencies = async (req, res) => {
  try {
    const agencies = await agencyService.getAllAgencies();
    res.json(agencies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch agencies" });
  }
};

const getAgencyById = async (req, res) => {
  try {
    const { id } = req.params;
    const agency = await agencyService.getAgencyById(id);
    if (!agency) return res.status(404).json({ error: "Agency not found" });
    res.json(agency);
  } catch (error) {
    res.status(500).json({ error: "Error fetching agency details" });
  }
};

const updateAgency = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await agencyService.updateAgency(id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update agency" });
  }
};

const deleteAgency = async (req, res) => {
  try {
    const { id } = req.params;
    await agencyService.deleteAgency(id);
    res.json({ message: "Agency deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete agency" });
  }
};
const createServiceType = async (req, res) => {
  try {
    if (!req.body.service_type) {
      return res.status(400).json({ error: "Service Name is required" });
    }
    const newService = await agencyService.createServiceType(req.body);
    res.status(201).json(newService);
  } catch (error) {
    console.error("Create Service Error:", error);
    res.status(500).json({ error: "Failed to create service type" });
  }
};

const getServiceTypes = async (req, res) => {
  try {
    const services = await agencyService.getAllServiceTypes();
    res.json(services);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to fetch service types" });
  }
};

module.exports = {
  createAgency,
  getAgencies,
  getAgencyById,
  updateAgency,
  deleteAgency,
  createServiceType,
  getServiceTypes
};