const student = (req, res) => {
  const x = 20;

  if (x < 10) {
    return res.send('x is less than 10');
  }
  res.send('x is 10 or more');
};

module.exports = { student };