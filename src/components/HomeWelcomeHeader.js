/**
 * Homepage welcome line shared by guest and logged-in free users.
 * @param {{ as?: "h1" | "h2" }} props
 */
export default function HomeWelcomeHeader({ as: Heading = "h1" }) {
  return (
    <>
      <Heading className="MembersGetMore">
        Welcome to <span className="TitleColouring">Soccer Stats Hub</span>
      </Heading>
      <p className="Blurb">
        The best for in-depth football statistics, analytics and predictions
      </p>
    </>
  );
}