const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Get all roles with their capabilities
router.get('/roles', async (req, res) => {
  const roles = await prisma.role.findMany({
    include: {
      roleCapabilities: { include: { capability: true } }
    }
  });
  res.json(roles);
});

// Get all capabilities
router.get('/capabilities', async (req, res) => {
  const capabilities = await prisma.capability.findMany();
  res.json(capabilities);
});

// Create a new role
router.post('/roles', async (req, res) => {
  const { name } = req.body;
  const role = await prisma.role.create({ data: { name } });
  res.json(role);
});

// Create a new capability
router.post('/capabilities', async (req, res) => {
  const { name } = req.body;
  const capability = await prisma.capability.create({ data: { name } });
  res.json(capability);
});

// Assign or remove capability to/from a role based on granted boolean
router.post('/roles/:roleId/capability', async (req, res) => {
  const { capabilityId, granted } = req.body;
  const { roleId } = req.params;
  if(granted) {
    const rc = await prisma.roleCapability.upsert({
      where: { roleId_capabilityId: { roleId: parseInt(roleId), capabilityId: parseInt(capabilityId) } },
      update: {},
      create: { roleId: parseInt(roleId), capabilityId: parseInt(capabilityId) }
    });
    return res.json({ message: "Capability assigned", rc });
  } else {
    await prisma.roleCapability.deleteMany({
      where: { roleId: parseInt(roleId), capabilityId: parseInt(capabilityId) }
    });
    return res.json({ message: "Capability removed" });
  }
});

module.exports = router;
