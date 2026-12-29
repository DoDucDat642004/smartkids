const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { BadRequestException } = require('@nestjs/common');
const id = () => new mongoose.Types.ObjectId();

function assertOneSuccess(results) {
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  for (const result of results) {
    if (result.status === 'rejected') {
      assert.ok(result.reason instanceof BadRequestException, String(result.reason));
    }
  }
}

async function main() {
  const port = process.argv[2];
  assert.match(port, /^\d+$/);
  await mongoose.connect(
    `mongodb://127.0.0.1:${port}/test_${id()}?directConnection=true&replicaSet=rs0`,
    { serverSelectionTimeoutMS: 6000 },
  );

  const { BookingService } = require('../src/booking/booking.service');
  const { BookingSchema } = require('../src/booking/entities/booking.entity');
  const Booking = mongoose.model('Booking', BookingSchema);
  mongoose.model('User', new mongoose.Schema({ fullName: String }));
  await Booking.init();
  const service = new BookingService(Booking);
  const start = Date.now() + 86400000;
  const slot = {
    tutorId: String(id()),
    startTime: new Date(start).toISOString(),
    endTime: new Date(start + 3600000).toISOString(),
  };

  const attempts = Array.from({ length: 5 }, () => service.createClass(slot));
  assertOneSuccess(await Promise.allSettled(attempts));
  assert.equal(await Booking.countDocuments(), 1);
  console.log('PASS concurrent classes for one tutor');

  await service.createClass({ ...slot, tutorId: String(id()) });
  const student = String(id());
  const classes = await Booking.find();
  assert.equal(classes.length, 2);
  const enrollments = classes.map(c => service.addStudent(String(c._id), student));
  assertOneSuccess(await Promise.allSettled(enrollments));
  assert.equal(await Booking.countDocuments({ students: student }), 1);
  console.log('PASS concurrent enrollment in overlapping classes');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
