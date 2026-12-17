import express from "express";
import Database from "better-sqlite3";
import cors from "cors";
const db = new Database("cinema.db");
const app = express();
app.use(cors());
app.use(express.json());

app.get(`/movies`, (req, res) => {
  const movies = db.prepare(`select * from movies`).all();
  if (!movies) {
    return res.status(404).send(`kino oldsongui`);
  } else {
    return res.json(movies);
  }
});
app.get(`/movies/:id`, (req, res) => {
  const id = req.params.id;
  const movies = db.prepare("select * from movies where id = ?").get(id);
  if (!movies) {
    return res.status(404).send(`kino oldsongui`);
  } else {
    return res.status(200).json(movies);
  }
});
app.get(`/tickets/:id`, (req, res) => {
  const id = req.params.id;
  const tickets = db.prepare("select * from tickets where id = ?").get(id);
  if (!tickets) {
    return res.status(404).send(`ticket oldsongui`);
  } else {
    return res.status(200).json(tickets);
  }
});

app.get(`/tickets`, (req, res) => {
  const tickets = db
    .prepare(
      `select tickets.id, tickets.customer, movie_id, movies.title from tickets join movies on tickets.movie_id = movies.id
    `,
    )
    .all();
  res.json(tickets);
});

const buyTicket = db.transaction((id, customer) => {
  db.prepare(`update movies set seats = seats - 1 where id = ?`).run(id);
  const result = db
    .prepare(`insert into tickets (movie_id, customer) values (?, ?)`)
    .run(id, customer);
  return result.lastInsertRowid;
});

const findMovie = (id) => {
  const movie = db.prepare(`select * from movies where id = ?`).get(id);
  return movie;
};

app.post(`/movies/:id/tickets`, (req, res) => {
  const id = Number(req.params.id);
  const { customer } = req.body;
  const movie = findMovie(id);
  console.log(movie);

  if (!movie) {
    return res.status(404).json({ error: "Кино олдсонгүй" });
  }
  if (!customer) {
    return res.status(400).json({ error: "Нэрээ бичнэ үү" });
  }
  if (movie.seats === 0) {
    return res.status(400).json({ error: "Суудал дууссан" });
  }
  const lastId = buyTicket(id, customer);
  const mdq = movie.seats;
});

app.listen(4000, () => {
  console.log(`http:localhost:4000`);
});
