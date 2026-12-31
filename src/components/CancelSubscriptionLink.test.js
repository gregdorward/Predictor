import { render, screen } from "@testing-library/react";
import CancelSubscriptionLink from "./CancelSubscriptionLink";
import { useAuth } from "../logic/authProvider";

jest.mock("../logic/authProvider", () => ({
  useAuth: jest.fn(),
}));

describe("CancelSubscriptionLink", () => {
  it("hides the button for signed-out visitors", () => {
    useAuth.mockReturnValue({
      user: null,
      isPaidUser: false,
      loading: false,
    });

    render(<CancelSubscriptionLink />);

    expect(
      screen.queryByRole("button", { name: "Cancel Subscription" })
    ).not.toBeInTheDocument();
  });

  it("hides the button for logged-in free users", () => {
    useAuth.mockReturnValue({
      user: { uid: "u1" },
      isPaidUser: false,
      loading: false,
    });

    render(<CancelSubscriptionLink />);

    expect(
      screen.queryByRole("button", { name: "Cancel Subscription" })
    ).not.toBeInTheDocument();
  });

  it("hides the button while subscription status is loading", () => {
    useAuth.mockReturnValue({
      user: { uid: "u1" },
      isPaidUser: true,
      loading: true,
    });

    render(<CancelSubscriptionLink />);

    expect(
      screen.queryByRole("button", { name: "Cancel Subscription" })
    ).not.toBeInTheDocument();
  });

  it("shows the button for paid users", () => {
    useAuth.mockReturnValue({
      user: { uid: "u1" },
      isPaidUser: true,
      loading: false,
    });

    render(<CancelSubscriptionLink />);

    expect(
      screen.getByRole("button", { name: "Cancel Subscription" })
    ).toBeInTheDocument();
  });
});
