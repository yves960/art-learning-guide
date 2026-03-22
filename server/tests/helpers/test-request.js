const request = require('supertest');
const app = require('../src/index');

function testRequest() {
  return request(app);
}

module.exports = { testRequest };
